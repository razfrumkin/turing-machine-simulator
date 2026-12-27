//! The only module that talks to JavaScript.

use tsify::{Ts, Tsify};
use wasm_bindgen::prelude::{JsError, wasm_bindgen};

use crate::{CompileResult, Syntax};

#[wasm_bindgen]
pub fn compile(source: &str) -> Result<Ts<CompileResult>, JsError> {
    Ok(crate::compile(source).into_ts()?)
}

#[wasm_bindgen]
pub fn tokenize(source: &str) -> Result<Ts<Syntax>, JsError> {
    Ok(crate::tokenize(source).into_ts()?)
}
