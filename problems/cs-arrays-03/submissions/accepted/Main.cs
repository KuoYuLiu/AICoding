using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = ReadInts();
        long sum = 0;
        foreach (int x in a) sum += x;
        var above = new List<int>();
        foreach (int x in a) {
            if ((long)x * a.Length > sum) above.Add(x);
        }
        Console.WriteLine(above.Count == 0 ? "none" : string.Join(" ", above));
    }
}
