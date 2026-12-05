using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int m = p[0], fee;
        if (m >= 1000) fee = 0;
        else if (m >= 500) fee = 60;
        else fee = 100;
        if (p[1] == 1) fee += 50;
        Console.WriteLine(fee + " " + (m + fee));
    }
}
