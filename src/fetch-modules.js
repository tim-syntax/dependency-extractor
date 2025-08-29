const axios = require("axios");
const fs = require("fs");
const readline = require("readline").createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function fetchPackagesFromSearch(
  searchUrl,
  outputFile = "fetched-packages.txt",
  maxPackages = 1000
) {
  try {
    console.log(`Fetching packages from: ${searchUrl}`);

    // Parse the search URL to extract search parameters
    const url = new URL(searchUrl);
    const searchQuery = url.searchParams.get("q") || "";
    const page = parseInt(url.searchParams.get("page") || "0");
    const ranking = url.searchParams.get("ranking") || "optimal";

    console.log(`Search query: ${searchQuery}`);
    console.log(`Page: ${page}`);
    console.log(`Ranking: ${ranking}`);

    const packageNames = [];
    let currentPage = page;
    let totalFetched = 0;

    while (totalFetched < maxPackages) {
      console.log(`Fetching page ${currentPage}...`);

      // Construct the npm search API URL
      const apiUrl = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(
        searchQuery
      )}&size=250&from=${currentPage * 250}&ranking=${ranking}`;

      const response = await axios.get(apiUrl);
      const data = response.data;

      if (!data.objects || data.objects.length === 0) {
        console.log("No more packages found.");
        break;
      }

      // Extract package names from the search results
      const pagePackages = data.objects.map((obj) => obj.package.name);
      packageNames.push(...pagePackages);
      totalFetched += pagePackages.length;

      console.log(
        `Fetched ${pagePackages.length} packages from page ${currentPage} (Total: ${totalFetched})`
      );

      // If we got fewer packages than requested, we've reached the end
      if (pagePackages.length < 250) {
        break;
      }

      currentPage++;

      // Add a small delay to be respectful to the API
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // Limit to maxPackages if we fetched more
    const finalPackages = packageNames.slice(0, maxPackages);

    // Write to output file
    const output = finalPackages.join("\n");
    fs.writeFileSync(outputFile, output);

    console.log(`\nSuccessfully fetched ${finalPackages.length} packages`);
    console.log(`Results saved to: ${outputFile}`);

    return finalPackages;
  } catch (error) {
    console.error("Error fetching packages:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    throw error;
  }
}

async function interactiveMode() {
  try {
    // Get search URL
    const searchUrl = await new Promise((resolve) => {
      readline.question("Enter npm search URL: ", (input) => {
        resolve(input.trim());
      });
    });

    if (!searchUrl) {
      console.log("No URL provided. Exiting...");
      readline.close();
      return;
    }

    // Validate URL
    try {
      new URL(searchUrl);
    } catch (error) {
      console.error("Invalid URL provided:", searchUrl);
      readline.close();
      return;
    }

    // Get output filename
    const outputFile = await new Promise((resolve) => {
      readline.question(
        "Enter output filename (default: fetched-packages.txt): ",
        (input) => {
          resolve(input.trim() || "fetched-packages.txt");
        }
      );
    });

    // Get max packages
    const maxPackagesInput = await new Promise((resolve) => {
      readline.question(
        "Enter max number of packages (default: 1000): ",
        (input) => {
          resolve(input.trim() || "1000");
        }
      );
    });

    const maxPackages = parseInt(maxPackagesInput) || 1000;

    readline.close();

    // Run the fetch
    await fetchPackagesFromSearch(searchUrl, outputFile, maxPackages);
    console.log("Fetch completed successfully!");
  } catch (error) {
    console.error("Error in interactive mode:", error.message);
    readline.close();
  }
}

// Check command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
  // Interactive mode
  console.log("=== NPM Package Fetcher ===");
  console.log("This tool extracts package names from npm search URLs");
  console.log("");
  interactiveMode();
} else if (args.length >= 1) {
  // Command line mode
  const searchUrl = args[0];
  const outputFile = args[1] || "fetched-packages.txt";
  const maxPackages = parseInt(args[2]) || 1000;

  // Validate URL
  try {
    new URL(searchUrl);
  } catch (error) {
    console.error("Invalid URL provided:", searchUrl);
    process.exit(1);
  }

  // Run the fetch
  fetchPackagesFromSearch(searchUrl, outputFile, maxPackages)
    .then(() => {
      console.log("Fetch completed successfully!");
    })
    .catch((error) => {
      console.error("Fetch failed:", error.message);
      process.exit(1);
    });
} else {
  console.log("Usage:");
  console.log(
    "  node fetch-modules.js                                    # Interactive mode"
  );
  console.log(
    "  node fetch-modules.js <search-url> [output-file] [max-packages]"
  );
  console.log("");
  console.log("Examples:");
  console.log("  node fetch-modules.js");
  console.log(
    '  node fetch-modules.js "https://www.npmjs.com/search?q=keywords:front-end&page=0&ranking=optimal"'
  );
  console.log(
    '  node fetch-modules.js "https://www.npmjs.com/search?q=keywords:front-end&page=0&ranking=optimal" fetched-front-end.txt'
  );
  console.log(
    '  node fetch-modules.js "https://www.npmjs.com/search?q=keywords:front-end&page=0&ranking=optimal" fetched-front-end.txt 500'
  );
  process.exit(1);
}
