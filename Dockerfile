FROM node:22-alpine
LABEL org.opencontainers.image.title="Strong Tower Consulting Freight Intelligence MCP Server"
LABEL org.opencontainers.image.description="Zero-auth MCP server for ANSI X12 freight EDI validation, U.S. EIA diesel FSC, USDOT FMCSA carrier census, LTL NMFC density, lane math, and Freight AI governance."
LABEL org.opencontainers.image.vendor="Strong Tower Consulting, LLC"
LABEL org.opencontainers.image.url="https://strongtoweronline.com/ai-consulting"
LABEL org.opencontainers.image.source="https://github.com/stjmelliott/strong-tower-freight-mcp"
LABEL org.opencontainers.image.documentation="https://mcp.strongtoweronline.com/"
LABEL org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json server.json LICENSE README.md ./
COPY src ./src
COPY bin ./bin
ENTRYPOINT ["node", "bin/mcp-stdio.mjs"]
