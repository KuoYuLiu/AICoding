using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string s = Console.ReadLine().Trim();
            if (int.TryParse(s, out int v)) Console.WriteLine("ok " + v);
            else Console.WriteLine("invalid");
        }
    }
}
