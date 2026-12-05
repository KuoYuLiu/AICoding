using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int x = int.Parse(Console.ReadLine()), pos = -1;
        for (int i = 0; i < a.Length; i++)
            if (a[i] == x) {
                pos = i + 1;
                break;
            }
        Console.WriteLine(pos);
    }
}
