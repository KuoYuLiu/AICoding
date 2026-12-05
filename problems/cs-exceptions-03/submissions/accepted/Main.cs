using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            try {
                Console.WriteLine(a[int.Parse(t)]);
            } catch (IndexOutOfRangeException) {
                Console.WriteLine("index out of range");
            }
        }
    }
}
