using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long sum = 0;
        int i = 0;
        var parts = new List<string>();
        foreach (string t in Console.ReadLine().Split()) {
            sum += int.Parse(t);
            i++;
            parts.Add(((double)sum / i).ToString("F1"));
        }
        Console.WriteLine(string.Join(" ", parts));
    }
}
