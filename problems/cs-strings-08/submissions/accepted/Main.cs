using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] w = Console.ReadLine().Split();
        string joined = w[0] + "_" + w[1];
        Console.WriteLine(joined);
        Console.WriteLine(joined.Length);
    }
}
