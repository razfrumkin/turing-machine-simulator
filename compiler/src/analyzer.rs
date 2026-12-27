use std::collections::{HashMap, HashSet};

use crate::ast::{CaseNode, Name, Program, StateNode, SymbolNode, TargetNode};
use crate::diagnostic::{Diagnostic, Problem};
use crate::machine::{Case, Machine, State};
use crate::span::Span;

/// Checks names and builds the machine. The machine is only usable when there
/// are no diagnostics.
pub fn analyze(program: &Program, diagnostics: &mut Vec<Diagnostic>) -> Option<Machine> {
    let mut analyzer = Analyzer {
        names: HashMap::new(),
        has_all_names: program.has_all_names,
        diagnostics,
    };
    analyzer.declare_names(program);
    let initial_state = analyzer.find_initial_state(&program.states);
    let states = program
        .states
        .iter()
        .filter_map(|state| analyzer.build_state(state))
        .collect();

    Some(Machine {
        initial_state: initial_state?,
        states,
    })
}

#[derive(Clone, Copy)]
enum Declaration {
    State,
    /// `None` when the constant's value is broken, which is already reported.
    Constant(Option<char>),
}

struct Analyzer<'a> {
    names: HashMap<&'a str, Declaration>,
    has_all_names: bool,
    diagnostics: &'a mut Vec<Diagnostic>,
}

impl<'a> Analyzer<'a> {
    fn declare_names(&mut self, program: &'a Program) {
        let constants = program
            .constants
            .iter()
            .map(|constant| (&constant.name, Declaration::Constant(constant.value)));
        let states = program
            .states
            .iter()
            .filter_map(|state| state.name.as_ref())
            .map(|name| (name, Declaration::State));

        let mut declarations: Vec<_> = constants.chain(states).collect();
        declarations.sort_by_key(|(name, _)| name.span.start);

        for (name, declaration) in declarations {
            if self.names.contains_key(name.text.as_str()) {
                self.report(
                    Problem::DuplicateName {
                        name: name.text.clone(),
                    },
                    name.span,
                );
            } else {
                self.names.insert(&name.text, declaration);
            }
        }
    }

    fn find_initial_state(&mut self, states: &[StateNode]) -> Option<String> {
        let mut initial_states = states
            .iter()
            .filter_map(|state| state.initial.map(|span| (state, span)));

        let Some((first, _)) = initial_states.next() else {
            if self.has_all_names {
                let start_of_file = Span {
                    start: 0,
                    end: 0,
                    line: 1,
                    column: 1,
                };
                self.report(Problem::MissingInitialState, start_of_file);
            }

            return None;
        };

        for (_, span) in initial_states {
            self.report(Problem::MultipleInitialStates, span);
        }

        first.name.as_ref().map(|name| name.text.clone())
    }

    fn build_state(&mut self, state: &StateNode) -> Option<State> {
        let mut symbols = HashSet::new();
        let mut cases = Vec::new();

        for case in &state.cases {
            let read = self.resolve_symbol(&case.read);
            if let Some(symbol) = read.filter(|symbol| !symbols.insert(*symbol)) {
                self.report(Problem::DuplicateCase { symbol }, case.read.span());
            }

            cases.extend(self.build_case(case, read, state.name.as_ref()));
        }

        Some(State {
            name: state.name.as_ref()?.text.clone(),
            cases,
        })
    }

    fn build_case(
        &mut self,
        case: &CaseNode,
        read: Option<char>,
        state: Option<&Name>,
    ) -> Option<Case> {
        // Both are resolved before `?`, so each can report its own problem.
        let write = self.resolve_symbol(&case.write);
        let target = match &case.target {
            TargetNode::Itself(_) => state,
            TargetNode::State(name) => self.resolve_state(name),
        };

        Some(Case {
            read: read?,
            write: write?,
            direction: case.direction,
            target: target?.text.clone(),
            span: case.span,
        })
    }

    fn resolve_symbol(&mut self, symbol: &SymbolNode) -> Option<char> {
        let name = match symbol {
            SymbolNode::Literal { value, .. } => return *value,
            SymbolNode::Constant(name) => name,
        };

        if let Some(Declaration::Constant(value)) = self.names.get(name.text.as_str()) {
            return *value;
        }

        self.report_unknown(name, |name| Problem::UnknownConstant { name });

        None
    }

    fn resolve_state<'b>(&mut self, name: &'b Name) -> Option<&'b Name> {
        if let Some(Declaration::State) = self.names.get(name.text.as_str()) {
            return Some(name);
        }

        self.report_unknown(name, |name| Problem::UnknownState { name });

        None
    }

    fn report_unknown(&mut self, name: &Name, problem: impl FnOnce(String) -> Problem) {
        if self.has_all_names {
            self.report(problem(name.text.clone()), name.span);
        }
    }

    fn report(&mut self, problem: Problem, span: Span) {
        self.diagnostics.push(Diagnostic { problem, span });
    }
}
