using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int a = p[0], b = p[1];
        if (a > b) Console.WriteLine(a + " > " + b);
        else if (a < b) Console.WriteLine(a + " < " + b);
        else Console.WriteLine(a + " == " + b);
    }
}
