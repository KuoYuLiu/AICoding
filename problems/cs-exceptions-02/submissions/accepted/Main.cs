using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        long sum = 0;
        for (int i = 0; i < q; i++) {
            string s = Console.ReadLine().Trim();
            try {
                int v = int.Parse(s);
                Console.WriteLine(v);
                sum += v;
            } catch (FormatException) {
                Console.WriteLine("not a number: " + s);
            }
        }
        Console.WriteLine(sum);
    }
}
