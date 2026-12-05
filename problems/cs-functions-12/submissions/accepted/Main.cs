using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string say(int d) {
        string[] names = { "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine" };
        return names[d];
    }

    static void Main()
    {
        string s = Console.ReadLine().Trim();
        var words = new List<string>();
        foreach (char c in s) words.Add(say(c - '0'));
        Console.WriteLine(string.Join("-", words));
    }
}
