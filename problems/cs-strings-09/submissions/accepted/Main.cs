using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] words = Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        int longest = 0;
        foreach (string w in words) longest = Math.Max(longest, w.Length);
        Console.WriteLine(words.Length + " " + longest);
    }
}
