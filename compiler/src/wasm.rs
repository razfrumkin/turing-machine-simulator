//! The only module that talks to JavaScript.

use tsify::{Ts, Tsify};
use wasm_bindgen::prelude::{JsError, wasm_bindgen};

use crate::CompileResult;

#[wasm_bindgen]
pub fn compile(source: &str) -> Result<Ts<CompileResult>, JsError> {
    Ok(crate::compile(source).into_ts()?)
}
