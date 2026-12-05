using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        string text = Console.ReadLine();
        for (int i = 1; i <= n; i++) Console.WriteLine(i + ": " + text);
    }
}
