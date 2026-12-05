using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        string[] w = Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        Array.Sort(w, StringComparer.Ordinal);
        foreach (string x in w) Console.WriteLine(x);
    }
}
