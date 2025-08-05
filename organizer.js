import fs from "node:fs/promises";
import path from "path";
import readline from "readline";

async function main() {
  var args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("No arguments were given.");
    return;
  }
  if (args.includes("-recursive")) {
    args = args.filter((arg) => arg !== "-recursive");
    var recursive = true;
  }
  if (args.includes("-manual")) {
    args = args.filter((arg) => arg !== "-manual");
    var [userData, sortRemainder, remainderName] = await getUserInput();
    var success = await moveFiles(
      args,
      userData,
      sortRemainder,
      remainderName,
      recursive
    );
  } else {
    var success = await moveFiles(
      args,
      undefined,
      sortRemainder,
      remainderName,
      recursive
    );
  }

  if (success[0]) console.log(`Successfully copied ${success[1]} files.`);
}

async function getUserInput() {
  var rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  var prompt = (query) => new Promise((resolve) => rl.question(query, resolve));

  try {
    var folder = "";
    var result = {};
    while (true) {
      folder = await prompt(
        "What do you want to call this folder? (Leave empty and press enter if you don't want to create another)\n"
      );
      if (folder.length === 0) {
        break;
      }
      var fileExts = await prompt(
        `Which file extensions do you want to move to ${folder}? Seperate them by commas and always use a leading dot.\n`
      );
      result[folder] = fileExts;
    }
    while (true) {
      var sortRemainder = await prompt(
        "Do you also want to move the files that are not the previously listed file types? (Y/N) \n"
      );
      if (
        sortRemainder.toLowerCase() === "y" ||
        sortRemainder.toLowerCase() === "n"
      ) {
        break;
      }
    }
    if (sortRemainder.toLowerCase() === "y") {
      var remainderName = await prompt(
        "What should be the remainder files' folder called? (Default: Remainder)\n"
      );
      sortRemainder = true;
    } else {
      sortRemainder = false;
    }
    if (sortRemainder && remainderName.length === 0) {
      remainderName = "Remainder";
    }
    rl.close();
  } catch (e) {
    console.error("Error: ", e);
  }
  return [result, sortRemainder, remainderName];
}

async function moveFiles(
  args,
  data = [],
  sortRemainder = true,
  remainderName = "Remainder",
  recursive = false
) {
  var oldPath = args[0];
  var newPath = args[1];
  try {
    if (recursive) {
      var files = await fs.readdir(oldPath, { recursive: true });
    } else {
      var files = await fs.readdir(oldPath);
    }
    //console.log(files);
  } catch (err) {
    console.log("Directory doesn't exist: " + err);
    return false;
  }
  try {
    var newdir = await fs.readdir(newPath, { recursive: true });
  } catch (err) {
    console.log("Directory doesn't exist: " + err);
    return false;
  }
  if (Object.keys(data).length > 0) {
    var folders = Object.keys(data);
    var sorting = data;
  } else {
    var folders = ["Images", "Documents", "Videos"];
    var sorting = {
      Images: ".png, .jpg, .jpeg, .webp, .gif",
      Videos: ".mp4, .mkv, .avi, .webm",
      Documents: ".pdf, .odt, .txt",
    };
  }
  if (sortRemainder) {
    folders.push(remainderName);
  }

  for (const folder of folders) {
    if (!newdir.includes(folder)) {
      await fs.mkdir(newPath + `/${folder}`);
    }
  }
  var copiedCount = 0;
  for (let file of files) {
    if (file.includes("/")) {
      var cleanedFile = file.split("/");
      cleanedFile = cleanedFile[cleanedFile.length - 1];
    } else {
      var cleanedFile = file;
    }
    let extension = path.extname(file).toLowerCase();
    if (
      extension === undefined ||
      extension === null ||
      extension.length === 0
    ) {
      continue;
    }
    let targetDir = Object.keys(sorting).find((key) =>
      sorting[key]
        .split(",")
        .map((ext) => ext.trim().toLowerCase())
        .includes(extension)
    );
    if (targetDir === undefined && sortRemainder) {
      if (newdir.includes(`${remainderName}/` + cleanedFile)) {
        console.log(
          `Skipping ${cleanedFile}, already exists in target directory.`
        );
        continue;
      }
      await fs.rename(
        oldPath + "/" + file,
        newPath + `/${remainderName}/` + cleanedFile
      );
      copiedCount++;
    } else if (targetDir === undefined && !sortRemainder) {
      continue;
    } else {
      if (newdir.includes(`${targetDir}/` + cleanedFile)) {
        console.log(
          `Skipping ${cleanedFile}, already exists in target directory.`
        );
        continue;
      }
      await fs.rename(
        oldPath + "/" + file,
        newPath + `/${targetDir}/` + cleanedFile
      );
      copiedCount++;
    }
  }
  if (sortRemainder) {
    let a = await fs.readdir(newPath + `/${remainderName}`);
    if (a.length === 0) {
      await fs.rmdir(newPath + `/${remainderName}`);
    }
  }

  return [true, copiedCount];
}

await main();
