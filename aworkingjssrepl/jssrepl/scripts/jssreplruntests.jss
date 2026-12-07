/*********/
print("\n\n\n")
print("╔══════════════════════════════════════════════════════════╗")
print("║   GraalVM JavaScript jssrepl script to run tests         ║")
print("║   **********************************************         ║")
print("╚══════════════════════════════════════════════════════════╝\n")

// Load the script in the repl, load(parameters[0] + "/scripts/jssreplruntests.jss")
function runScripts(scripts) {
  let failed = 0
  for( let i = 0; i < scripts.length; i++ ) {
    let script = scripts[i]
    print("\nRunning:" + 'load(parameters[0] + "/scripts/' + script + '"' + ")\n")
    try {      
      load(parameters[0] + "/scripts/" + script )
      print("\nLoaded OK: " + script + "\n" )   // ← add this
    } catch (e) {
      failed++
      printErr('LOADING SCRIPT FAILED: ' + script + "\n" + e)
      if( e.stack ) printErr('     ' + e.stack)
    }

    // post-load hook, separate from load error handling
    if( script === "csv_to_json.jss" ) {
      try {
        print("Calling function: CSV_to_JSON()")
        CSV_to_JSON()
      } catch (e) {
        printErr('FUNCTION FAILED: CSV_to_JSON() in ' + script + "\n" + e)
      }
    }

    if( script === "helloworld.jss" ) { 
      print("Calling function: helloworld()")
      helloworld()
    }
  
  }

  if( failed > 0 ) {
    printErr( failed + ' script(s) loading failed.' )
  } else {
    print("\n\nAll " + scripts.length + ' script(s) loaded successfully.')
  }

  return failed
}


// Example running the test function in the REPL:
runScripts(['csvreader_jdbc.jss', 'csv_to_json.jss', 'getweather.jss', 'helloworld.jss', 'regextest.jss' ]) 





