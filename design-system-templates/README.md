# 🎨 Design System Templates

Pre-configured design systems from popular frameworks, ready to use with Super Designer and Claude Designer.

## Available Templates

### 1. **Material Design 3** (`material-design.json`)
- **Source:** Google Material Design
- **Style:** Modern, bold, dynamic
- **Best for:** Android apps, Google-like interfaces
- **Colors:** Dynamic color system with tonal palettes
- **Typography:** Roboto font family
- **Components:** Filled, outlined, text buttons; elevated cards

### 2. **Ant Design** (`ant-design.json`)
- **Source:** Ant Design (Alibaba)
- **Style:** Enterprise, professional, structured
- **Best for:** Admin panels, dashboards, B2B applications
- **Colors:** Blue primary with comprehensive palette
- **Typography:** System fonts with precise sizing
- **Components:** Multiple size variants, clear hierarchy

### 3. **Tailwind CSS** (`tailwind.json`)
- **Source:** Tailwind CSS
- **Style:** Utility-first, flexible, minimal
- **Best for:** Any project, highly customizable
- **Colors:** Comprehensive color scales (50-950)
- **Typography:** Sans, serif, mono families
- **Spacing:** Consistent scale from 0-96

### 4. **Chakra UI** (`chakra-ui.json`)
- **Source:** Chakra UI
- **Style:** Simple, modular, accessible
- **Best for:** React apps, accessible interfaces
- **Colors:** Semantic colors with alpha variants
- **Typography:** System fonts, clear hierarchy
- **Components:** Consistent sizing system

## Usage

### With Claude Code Commands

```bash
# 1. Copy a template to your prd folder
cp design-system-templates/material-design.json prd/design-system.json

# 2. Create UI iterations using the design system
/ui/iterate-design build a modern dashboard
```

### With Super Designer Extension

1. Open Super Designer sidebar
2. Select a design system template from the dropdown
3. Create your design
4. The template will automatically be applied

### Manual Usage

```bash
# Copy your preferred template
cp design-system-templates/ant-design.json prd/design-system.json

# Start designing!
```

## Template Comparison

| Feature | Material | Ant Design | Tailwind | Chakra UI |
|---------|----------|------------|----------|-----------|
| **Color Palette** | Tonal (50-950) | Numbered (1-10) | Numbered (50-950) | Numbered (50-900) |
| **Primary Color** | Purple | Blue | Customizable | Blue |
| **Font Stack** | Roboto | System fonts | System fonts | System fonts |
| **Border Radius** | 4-28px | 2-16px | 2px-9999px | 2px-1.5rem |
| **Shadow System** | Elevation levels | Named sizes | Named sizes | Named sizes |
| **Motion** | ✅ Defined | ✅ Defined | ❌ Not included | ❌ Not included |
| **Components** | ✅ Defined | ✅ Defined | ❌ Not included | ✅ Defined |

## Customization

You can customize any template:

```json
{
  "name": "My Custom Design System",
  "extends": "material-design",
  "colors": {
    "primary": "#FF6B6B",
    "secondary": "#4ECDC4"
  }
}
```

## Creating Your Own Template

1. **Start with a base template:**
   ```bash
   cp design-system-templates/tailwind.json design-system-templates/my-company.json
   ```

2. **Customize colors:**
   ```json
   {
     "name": "MyCompany Design System",
     "colors": {
       "brand": "#YOUR_COLOR",
       "accent": "#YOUR_ACCENT"
     }
   }
   ```

3. **Define typography:**
   ```json
   {
     "typography": {
       "fontFamily": {
         "sans": "YourFont, sans-serif"
       }
     }
   }
   ```

4. **Save and use:**
   ```bash
   cp design-system-templates/my-company.json prd/design-system.json
   ```

## Template Structure

Each template follows this structure:

```json
{
  "name": "Design System Name",
  "description": "Description",
  "version": "1.0",

  "colors": {
    "primary": "#hex",
    "semantic": { ... },
    "scales": { ... }
  },

  "typography": {
    "fontFamily": { ... },
    "fontSize": { ... },
    "fontWeight": { ... },
    "lineHeight": { ... }
  },

  "spacing": {
    "scale": [0, 4, 8, 16, ...]
  },

  "borderRadius": { ... },

  "shadows": { ... },

  "motion": {
    "easing": { ... },
    "duration": { ... }
  },

  "components": {
    "button": { ... },
    "card": { ... }
  }
}
```

## Best Practices

### 1. **Choose the Right Template**

- **Material Design:** For apps with Google-like aesthetic
- **Ant Design:** For enterprise/admin interfaces
- **Tailwind:** For maximum flexibility
- **Chakra UI:** For accessible React apps

### 2. **Customize, Don't Override**

```json
// Good - Extend the template
{
  "extends": "material-design",
  "colors": {
    "custom": "#FF6B6B"
  }
}

// Avoid - Complete override loses template benefits
{
  "colors": { ... } // Loses all Material Design colors
}
```

### 3. **Maintain Consistency**

- Use the same spacing scale throughout
- Stick to the defined color palette
- Follow the typography hierarchy

### 4. **Test Accessibility**

- Ensure color contrast ratios meet WCAG standards
- Test with screen readers
- Verify keyboard navigation

## Integration Examples

### Example 1: Material Dashboard

```bash
# Use Material Design template
cp design-system-templates/material-design.json prd/design-system.json

# Generate dashboard
/ui/iterate-design create an analytics dashboard with metric cards
```

Result: Dashboard with Material Design elevation, colors, and typography.

### Example 2: Enterprise Admin Panel

```bash
# Use Ant Design template
cp design-system-templates/ant-design.json prd/design-system.json

# Generate admin panel
/ui/iterate-design build a user management admin panel
```

Result: Professional, structured interface with Ant Design components.

### Example 3: Custom Branded Site

```bash
# Start with Tailwind (most flexible)
cp design-system-templates/tailwind.json prd/my-brand.json

# Customize colors
# Edit my-brand.json with your brand colors

# Generate landing page
/ui/iterate-design modern SaaS landing page
```

Result: Fully branded landing page with custom colors.

## Templates in Super Designer Extension

The extension automatically loads these templates:

1. **Sidebar Dropdown:** Select from available templates
2. **Auto-apply:** Selected template is used for generation
3. **Preview:** See template colors/fonts in the UI
4. **Switch:** Change templates mid-project

## Contributing

Want to add a template?

1. Create `design-system-templates/your-system.json`
2. Follow the structure above
3. Include comprehensive colors, typography, spacing
4. Test with Super Designer
5. Submit a pull request!

## Resources

- [Material Design](https://m3.material.io/)
- [Ant Design](https://ant.design/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Chakra UI](https://chakra-ui.com/)

---

**Happy designing! 🎨**
