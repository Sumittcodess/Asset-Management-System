# ESLint and Prettier Setup Guide

## Overview

This project is configured with ESLint and Prettier for consistent code formatting and linting. The setup ensures:

- Automatic code formatting on save
- Consistent code style across the team
- Linting errors are caught and reported
- ESLint and Prettier work together without conflicts

## Configuration Files

### 1. **eslint.config.mjs**

Main ESLint configuration file using the new Flat Config format (ESLint 9+). It includes:

- Next.js recommended rules
- TypeScript support
- Prettier integration
- Custom formatting rules for consistency

### 2. **.prettierrc.json**

Prettier configuration file that defines code formatting rules:

- Single quotes for strings
- 2-space indentation
- Line width of 100 characters
- Trailing commas in ES5 style
- Semicolons at the end of statements

### 3. **.prettierignore**

Files and folders excluded from Prettier formatting.

### 4. **.vscode/settings.json**

VS Code workspace settings for automatic formatting and linting on save.

### 5. **.vscode/extensions.json**

Recommended VS Code extensions for the project.

## NPM Scripts

Available scripts in package.json:

```bash
# Lint the entire project
npm run lint

# Fix all linting errors automatically
npm run lint:fix

# Format files with Prettier
npm run format

# Check if files are properly formatted (without changing them)
npm run format:check
```

## VS Code Setup

### Installation Requirements

Make sure you have these VS Code extensions installed:

1. **ESLint** - Microsoft's ESLint extension
   - ID: `dbaeumer.vscode-eslint`

2. **Prettier** - Code formatter
   - ID: `esbenp.prettier-vscode`

### Auto-Install Extensions

When you open this project in VS Code, you may see a prompt to install the recommended extensions. Click "Install All" or navigate to `.vscode/extensions.json` to see the list.

### Manual Installation

If you need to install extensions manually:

1. Open VS Code Extensions (Ctrl+Shift+X / Cmd+Shift+X)
2. Search for "ESLint" and install by Microsoft
3. Search for "Prettier" and install by Prettier

## How Automatic Formatting Works

### On File Save

When you save a file (Ctrl+S / Cmd+S):

1. **Prettier** formats the code according to `.prettierrc.json`
2. **ESLint** runs and reports any linting errors
3. **ESLint with `--fix`** automatically fixes fixable issues
4. Formatting is applied automatically based on `editor.formatOnSave` setting

### Manual Formatting

- **Format Current File**: Right-click → Format Document (or Shift+Alt+F / Shift+Option+F)
- **Format Selection**: Select code → Right-click → Format Selection
- **Command Palette**: Cmd+Shift+P / Ctrl+Shift+P → "Format Document"

## Configuration Details

### Formatting Rules (.prettierrc.json)

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### ESLint & Prettier Integration

The ESLint configuration includes:

- **prettier/prettier** rule: Enforces Prettier formatting rules
- **Disabled conflicting rules**: Rules that would conflict with Prettier are disabled:
  - `indent`
  - `quotes`
  - `semi`
  - `comma-dangle`
  - `arrow-parens`
  - `no-trailing-spaces`

- **eslint-config-prettier**: Disables all ESLint rules that would conflict with Prettier

## Troubleshooting

### Issue: Files not formatting on save

**Solution:**

1. Check if Prettier extension is installed
2. Verify `.vscode/settings.json` exists and has `"editor.formatOnSave": true`
3. Reload VS Code window (Cmd+R / Ctrl+R)
4. Check Output panel (View → Output) for any errors

### Issue: ESLint showing errors in IDE but not in terminal

**Solution:**

1. Make sure ESLint extension is installed
2. Check `eslint.validate` in `.vscode/settings.json`
3. Restart the ESLint server: Command Palette → "ESLint: Restart ESLint Server"

### Issue: Prettier and ESLint conflicting

**Solution:**
This setup uses `eslint-config-prettier` and `eslint-plugin-prettier` to prevent conflicts. If issues persist:

1. Verify both are installed: `npm list eslint-config-prettier eslint-plugin-prettier`
2. Check that `prettier` config is last in ESLint config array
3. Ensure disabled rules in ESLint config match your setup

### Issue: Slow formatting

**Solution:**

1. Check if you have too many files in the project root
2. Verify `.prettierignore` and `.eslintignore` exclude unnecessary folders
3. Disable format on save temporarily if it's causing slowness
4. Use `format:check` script before committing instead

## Best Practices

1. **Always use `npm run lint:fix`** before committing to catch and fix issues
2. **Check formatting** with `npm run format:check` in CI/CD pipelines
3. **Commit formatted code** - don't commit pre-formatted code
4. **Review ESLint warnings** - they're there to improve code quality
5. **Never disable rules globally** - disable only for specific lines/files when necessary

### Disabling Rules for Specific Cases

```typescript
// Disable for a single line
// eslint-disable-next-line rule-name
const example = badCode;

// Disable for a block
/* eslint-disable rule-name */
const moreCode = badCode;
/* eslint-enable rule-name */
```

## CI/CD Integration

To ensure code quality in your CI/CD pipeline, add these checks:

```bash
# Lint and fail on errors
npm run lint

# Check formatting (fail if files need formatting)
npm run format:check
```

Add to your workflow before running tests or building.

## Additional Resources

- [ESLint Documentation](https://eslint.org/docs/latest/)
- [Prettier Documentation](https://prettier.io/docs/en/)
- [Integrating Prettier with ESLint](https://prettier.io/docs/en/integrating-with-linters.html)
- [Next.js ESLint Configuration](https://nextjs.org/docs/basic-features/eslint)

## Team Guidelines

When working with this project:

1. **Before committing:**

   ```bash
   npm run lint:fix
   npm run format
   ```

2. **During development:** Use VS Code's auto-format on save
3. **Before pushing:** Run all checks
   ```bash
   npm run lint
   npm run format:check
   ```

## Questions?

Refer to the configuration files for specific rules or refer to the ESLint/Prettier documentation.
