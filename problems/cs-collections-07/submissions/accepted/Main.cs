using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var dict = new Dictionary<string, string>();
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            dict[p[0]] = p[1];
        }
        var output = new List<string>();
        foreach (string w in Console.ReadLine().Split())
            output.Add(dict.ContainsKey(w) ? dict[w] : "[" + w + "]");
        Console.WriteLine(string.Join(" ", output));
    }
}
