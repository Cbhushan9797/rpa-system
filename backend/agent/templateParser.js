// backend/agent/templateParser.js

export function parseSearchTemplate(text = "") {
  const lines = text.split("\n").map(l => l.trim());

  const data = {
    id: "",
    name: "",
    revision: "",
    aliasId: "",
    type: ""
  };

  for (let line of lines) {
    const [key, ...rest] = line.split(":");
    if (!key || rest.length === 0) continue;

    const value = rest.join(":").trim();

    switch (key.toLowerCase()) {
      case "id":
        data.id = value;
        break;
      case "name":
        data.name = value;
        break;
      case "revision":
        data.revision = value;
        break;
      case "aliasid":
        data.aliasId = value;
        break;
      case "type":
        data.type = value;
        break;
    }
  }

  return data;
}
