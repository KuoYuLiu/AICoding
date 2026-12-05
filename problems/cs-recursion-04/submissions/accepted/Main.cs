using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long power(int b, int e) {
        if (e == 0) return 1;
        return b * power(b, e - 1);
    }

    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(power(p[0], p[1]));
    }
}
