using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max3(int a, int b, int c) {
        return max2(max2(a, b), c);
    }

    static void Main()
    {
        int[] v = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(max3(v[0], v[1], v[2]));
    }
}
