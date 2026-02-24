## Attestation Generator API (NestJS + CQRS + TypeORM)

### Objectif

- **AttestationType**: modèle d’attestation (formulaire dynamique + layout rows/columns)
- **Field**: champ réutilisable (peut appartenir à plusieurs attestations)
- **Document**: instance remplie, avec valeurs stockées dans `document_field_values` (JSONB)

### Démarrage

- **PostgreSQL**:

```bash
docker compose up -d
```

- **API**:

```bash
cp .env.example .env
npm run start:dev
```

### Endpoints

#### 1) Créer un user

`POST /users`

```json
{ "email": "issa@example.com", "fullName": "Issa Sawadogo" }
```

#### 2) Créer un type d’attestation (fields + layout)

`POST /attestation-types`

```json
{
  "name": "Attestation de travail",
  "template": "<html>...</html>",
  "fields": [
    { "key": "firstName", "label": "Prénom", "type": "text", "required": true },
    { "key": "lastName", "label": "Nom", "type": "text", "required": true },
    { "key": "birthDate", "label": "Date de naissance", "type": "date" }
  ],
  "layout": [
    {
      "order": 1,
      "columns": [
        { "order": 1, "fieldKey": "firstName", "span": 4 },
        { "order": 2, "fieldKey": "lastName", "span": 4 },
        { "order": 3, "fieldKey": "birthDate", "span": 4 }
      ]
    }
  ]
}
```

#### 3) Récupérer le formulaire dynamique

`GET /attestation-types/:id/form`

Retour:
- `fields`: metadata de tous les champs (avec `required`)
- `layout`: rows/columns (chaque colonne contient aussi `field` pour éviter un join côté front)

#### 4) Créer un document (valeurs dynamiques)

`POST /attestation-types/:id/documents`

```json
{
  "userId": "UUID",
  "values": {
    "firstName": "Issa",
    "lastName": "Sawadogo",
    "birthDate": "2000-01-01"
  }
}
```

### Notes de modélisation (champs dynamiques)

- **Réutilisation des champs**: `fields` est global, et le lien `attestation_type_fields` porte les règles **par attestation** (`required`, `order`, `defaultValue`).
- **Layout**: `layout_rows` + `layout_columns` pour gérer grille (span 1..12) et ordre.
- **Valeurs dynamiques**: `document_field_values` stocke 1 ligne par `document_id` / `field_id`, avec `value` en **JSONB** (stable même si `field.key` change).
- **Validation**: lors de la création d’un document, on vérifie:
  - que les `fieldKey` envoyés existent dans le type
  - que les champs `required` sont présents

