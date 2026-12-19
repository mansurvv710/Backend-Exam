const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const currentYear = new Date().getFullYear();

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Kutubxona API",
            version: "1.0.0"
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            schemas: {
                AuthorInput: {
                    type: "object",
                    required: ["name"],
                    properties: {
                        name: { type: "string", minLength: 3 },
                        country: { type: "string", minLength: 2, nullable: true },
                        birthYear: { type: "integer", minimum: 1000, maximum: currentYear, nullable: true }
                    }
                },
                BookInput: {
                    type: "object",
                    required: ["title", "authorId"],
                    properties: {
                        title: { type: "string", minLength: 2 },
                        genre: { type: "string", minLength: 2, nullable: true },
                        year: { type: "integer", minimum: 1000, maximum: currentYear, nullable: true },
                        price: { type: "number", minimum: 0 },
                        authorId: { type: "integer" }
                    }
                },
                RegisterInput: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                        name: { type: "string", minLength: 3 },
                        email: { type: "string", format: "email" },
                        password: { type: "string", minLength: 6 }
                    }
                },
                LoginInput: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string", minLength: 6 }
                    }
                }
            }
        }
    },
    apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsDoc(options);

const setupSwagger = (app) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = { setupSwagger };
