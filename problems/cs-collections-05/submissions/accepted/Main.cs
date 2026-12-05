using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var seen = new HashSet<int>();
        for (int i = 0; i < a.Length; i++) {
            if (!seen.Add(a[i])) {
                Console.WriteLine(a[i] + " " + (i + 1));
                return;
            }
        }
        Console.WriteLine("none");
    }
}
