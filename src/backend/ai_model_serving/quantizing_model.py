from transformers import AutoTokenizer, AutoModelForCausalLM
from auto_gptq import AutoGPTQForCausalLM, BaseQuantizeConfig

model_path = "D:/PythonProjects/LLM_Models/Qwen3-Omni-30B-A3B-Instruct"
quantized_path = "D:/PythonProjects/LLM_Models/Qwen3-Omni-30B-A3B-Instruct-4bit"

quant_config = BaseQuantizeConfig(bits=4, group_size=128, desc_act=False)
tokenizer = AutoTokenizer.from_pretrained(model_path)

model = AutoGPTQForCausalLM.from_pretrained(model_path, quantize_config=quant_config)
model.quantize(tokenizer)
model.save_quantized(quantized_path)
