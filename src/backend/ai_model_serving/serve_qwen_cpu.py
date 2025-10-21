from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer
from auto_gptq import AutoGPTQForCausalLM
import torch

class Prompt(BaseModel):
    text: str

app = FastAPI()

model_path = "D:/PythonProjects/LLM_Models/Qwen3-Omni-30B-A3B-Instruct-4bit"
tokenizer = AutoTokenizer.from_pretrained(model_path)
model = AutoGPTQForCausalLM.from_quantized(model_path, device_map="cpu")

@app.post("/generate")
def generate(prompt: Prompt):
    inputs = tokenizer(prompt.text, return_tensors="pt")
    with torch.no_grad():
        output = model.generate(**inputs, max_new_tokens=128)
    return {"response": tokenizer.decode(output[0], skip_special_tokens=True)}