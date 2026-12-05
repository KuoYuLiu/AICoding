using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var rows = new List<string>();
        for (int i = 0; i < n; i++) rows.Add(Console.ReadLine());
        File.WriteAllLines("server.log", rows);
        int info = 0, warn = 0, err = 0;
        using (var errs = new StreamWriter("errors.log")) {
            foreach (string line in File.ReadAllLines("server.log")) {
                string level = line.Split(' ')[1];
                if (level == "INFO") info++;
                else if (level == "WARN") warn++;
                else {
                    err++;
                    errs.WriteLine(line);
                }
            }
        }
        Console.WriteLine($"INFO {info}\nWARN {warn}\nERROR {err}");
        string[] errors = File.ReadAllLines("errors.log");
        foreach (string line in errors) Console.WriteLine(line);
        if (errors.Length == 0) Console.WriteLine("no errors");
    }
}
