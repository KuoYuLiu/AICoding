using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        long v = 0;
        foreach (char c in s) v = v * 10 + (c - '0');
        Console.WriteLine(v);
        Console.WriteLine(v * 2);
    }
}
