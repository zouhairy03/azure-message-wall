# Azure Functions — Hello World example

A tiny serverless HTTP API. The same code runs **locally** for testing and **in Azure's cloud** when you deploy it.

## What's here
- `src/functions/hello.js` — the actual function (returns a JSON greeting)
- `host.json` / `local.settings.json` / `package.json` — Azure Functions config

## 1. Install the tools (one time)
```bash
# Azure CLI (to log in / deploy) and the Functions runtime (to run locally)
brew install azure-cli
brew tap azure/functions && brew install azure-functions-core-tools@4
```

## 2. Run it locally (no Azure account needed)
```bash
cd ~/azure
npm install
npm start
```
Then open: http://localhost:7071/api/hello?name=Zouhair

You should get back JSON like:
```json
{ "message": "Hello, Zouhair! This response came from an Azure Function.", "time": "..." }
```

## 3. Deploy to the real Azure cloud (needs a free account)
1. Make a free account: https://azure.microsoft.com/free
2. Log in: `az login`
3. Create the resources and deploy:
```bash
az group create --name hello-rg --location eastus
az storage account create --name hellostore$RANDOM --resource-group hello-rg --sku Standard_LRS
az functionapp create --resource-group hello-rg --consumption-plan-location eastus \
  --runtime node --runtime-version 20 --functions-version 4 \
  --name my-hello-app-$RANDOM --storage-account <the-name-from-above>
func azure functionapp publish <your-function-app-name>
```
Azure then gives you a public URL anyone can call.
