use serde::Serialize;
use tsify::Tsify;

#[derive(Debug, PartialEq, Eq, Serialize, Tsify)]
pub struct CompilerInfo {
    pub version: String,
}

impl CompilerInfo {
    pub fn current() -> Self {
        Self {
            version: env!("CARGO_PKG_VERSION").to_owned(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reports_the_crate_version() {
        assert_eq!(CompilerInfo::current().version, "0.1.0");
    }
}
