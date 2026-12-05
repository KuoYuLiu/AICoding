using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] pairs = Console.ReadLine().Trim().Split(';');
        foreach (string pair in pairs)
        {
            int eq = pair.IndexOf('=');
            string key = pair.Substring(0, eq), value = pair.Substring(eq + 1);
            Console.WriteLine(key + " -> " + (value == "" ? "(empty)" : value));
        }
        Console.WriteLine(pairs.Length);
    }
}
