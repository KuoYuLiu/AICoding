using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int x = p[0], y = p[1];
        if (x == 0 && y == 0) Console.WriteLine("origin");
        else if (y == 0) Console.WriteLine("x-axis");
        else if (x == 0) Console.WriteLine("y-axis");
        else if (x > 0) Console.WriteLine(y > 0 ? 1 : 4);
        else Console.WriteLine(y > 0 ? 2 : 3);
    }
}
