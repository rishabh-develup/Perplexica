# Docker Development Setup with Hot Reloading

This guide explains how to use the new development setup that enables hot reloading, so you don't need to rebuild the Docker container every time you make code changes.

## Quick Start

### Development Mode (with Hot Reloading)
```bash
./dev.sh
```

### Production Mode (requires rebuilding)
```bash
./prod.sh
```

## What's New

### 1. Development Dockerfile (`app.dockerfile.dev`)
- Optimized for development
- Runs `npm run dev` instead of building for production
- Enables Next.js hot reloading

### 2. Development Docker Compose (`docker-compose.dev.yaml`)
- Mounts your source code as volumes
- Changes to `src/`, `public/`, and config files are immediately reflected
- No need to rebuild the container for code changes

### 3. Convenience Scripts
- `dev.sh` - Start development environment
- `prod.sh` - Start production environment

## How Hot Reloading Works

1. **Source Code Mounting**: Your local `src/` directory is mounted into the container
2. **File Watching**: Next.js watches for file changes in development mode
3. **Automatic Reloading**: When you save a file, the UI automatically updates
4. **No Rebuilding**: Only configuration changes require container restart

## What Gets Hot Reloaded

✅ **Hot Reloaded (immediate):**
- React components in `src/components/`
- Pages in `src/app/`
- API routes in `src/app/api/`
- Utility functions in `src/lib/`
- CSS changes in `src/app/globals.css`
- Tailwind configuration

⚠️ **Requires Container Restart:**
- `package.json` dependencies
- Docker configuration files
- Environment variables
- System-level changes

## Development Workflow

1. **Start Development Environment:**
   ```bash
   ./dev.sh
   ```

2. **Make Code Changes:**
   - Edit any file in `src/`
   - Save the file
   - See changes immediately in browser

3. **Stop Development:**
   - Press `Ctrl+C` in terminal
   - Or run: `docker compose -f docker-compose.dev.yaml down`

## Troubleshooting

### Hot Reloading Not Working?
1. Check that you're using `./dev.sh` (not `./prod.sh`)
2. Verify the container is running in development mode
3. Check browser console for any errors

### Container Won't Start?
1. Stop all containers: `docker compose down`
2. Remove old images: `docker system prune -a`
3. Try again: `./dev.sh`

### Performance Issues?
1. The `node_modules` volume is shared for faster rebuilds
2. If you add new dependencies, restart the container
3. Large file operations might be slower due to volume mounting

## Switching Between Modes

- **Development → Production**: Run `./prod.sh`
- **Production → Development**: Run `./dev.sh`

## File Structure

```
perplexica/
├── app.dockerfile          # Production Dockerfile
├── app.dockerfile.dev      # Development Dockerfile
├── docker-compose.yaml     # Production compose
├── docker-compose.dev.yaml # Development compose
├── dev.sh                  # Development startup script
├── prod.sh                 # Production startup script
└── src/                    # Your source code (mounted in dev mode)
```

## Benefits

1. **Faster Development**: No more waiting for Docker builds
2. **Real-time Feedback**: See changes immediately
3. **Better Debugging**: Faster iteration cycles
4. **Same Environment**: Consistent with production setup
5. **Easy Switching**: Simple scripts to change modes

## Notes

- Development mode uses more resources but provides better developer experience
- Production mode is optimized for performance and security
- Both modes use the same database and external services
- The `node_modules` volume is shared to avoid reinstalling dependencies
