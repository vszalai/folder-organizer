# File Organizer

## Usage

This is a command-line tool that helps you organize files in a directory by moving them into separate folders based on their file extensions.

To use it run the following:

```
node organizer.js <source_directory> <destination_directory> [options]
```

Where:

- `<source_directory>` is the absolute path to the directory containing the files you want to organize.
- `<destination_directory>` is the absolute path to the directory where the organized files will be moved.
- `[options]` are optional flags that modify the behavior:
  - `-recursive`: Enables recursive file search.
  - `-manual`: Allows you to manually specify the file extensions and folder names for organizing the files.

If you use the `-manual` option, the script will prompt you to enter the folder names and the file extensions you want the script to move into that folder. You can also choose to move all the remaining files that don't match the specified extensions into a seperate folder.
