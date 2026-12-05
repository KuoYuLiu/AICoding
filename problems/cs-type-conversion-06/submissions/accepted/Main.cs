using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        int sum = 0;
        foreach (char c in s) sum += c - '0';
        Console.WriteLine(sum + " " + s.Length);
    }
}
