using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string toBin(int n) {
        if (n < 2) return n.ToString();
        return toBin(n / 2) + (n % 2);
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) Console.WriteLine(toBin(int.Parse(t)));
    }
}
