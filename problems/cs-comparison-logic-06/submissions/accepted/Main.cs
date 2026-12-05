using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        string a = p[0], b = p[1];
        Console.WriteLine(a == b ? "equal" : "different");
        int cmp = string.CompareOrdinal(a, b);
        Console.WriteLine(cmp == 0 ? "same" : (cmp < 0 ? a : b));
    }
}
