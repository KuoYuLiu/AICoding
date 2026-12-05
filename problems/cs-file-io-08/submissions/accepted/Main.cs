using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var settings = new List<string>();
        for (int i = 0; i < n; i++) settings.Add(Console.ReadLine().Trim());
        File.WriteAllLines("config.txt", settings);
        string key = Console.ReadLine().Trim(), ans = "missing";
        foreach (string line in File.ReadAllLines("config.txt")) {
            int k = line.IndexOf('=');
            if (line.Substring(0, k) == key) {
                ans = line.Substring(k + 1);
                break;
            }
        }
        Console.WriteLine(ans);
    }
}
