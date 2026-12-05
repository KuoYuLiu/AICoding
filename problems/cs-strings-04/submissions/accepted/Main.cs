using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] w = Console.ReadLine().Split();
        if (w[0] == w[1]) Console.WriteLine("same");
        else Console.WriteLine(string.CompareOrdinal(w[0], w[1]) < 0 ? w[0] : w[1]);
    }
}
