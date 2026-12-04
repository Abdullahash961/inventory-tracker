from fastapi import FastAPI

app= FastAPI()
@app.get("/")
def greet(): 
    return "welcome to Abdullah Track"


