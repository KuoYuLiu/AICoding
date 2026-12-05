using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
            try {
                Console.WriteLine(p[0] / p[1]);
            } catch (DivideByZeroException) {
                Console.WriteLine("error: divide by zero");
            }
        }
    }
}
