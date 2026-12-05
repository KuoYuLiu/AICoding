using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        string[] w = Console.ReadLine().Split();
        Array.Sort(w, (a, b) => a.Length != b.Length ? a.Length - b.Length : string.CompareOrdinal(a, b));
        foreach (string s in w) Console.WriteLine(s);
    }
}
