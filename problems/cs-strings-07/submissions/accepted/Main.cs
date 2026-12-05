using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().ToLower();
        int count = 0;
        foreach (char c in s)
            if ("aeiou".IndexOf(c) >= 0) count++;
        Console.WriteLine(count);
    }
}
