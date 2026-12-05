using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int readScore(string s) {
        int v = int.Parse(s);
        if (v < 1 || v > 100) throw new ArgumentOutOfRangeException("s");
        return v;
    }

    static void Main()
    {
        string[] tokens = Console.In.ReadToEnd().Split(new[] { ' ', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries);
        foreach (string s in tokens) {
            try {
                Console.WriteLine("got " + readScore(s));
                return;
            } catch (Exception e) when (e is FormatException || e is ArgumentOutOfRangeException) {
                Console.WriteLine("try again");
            }
        }
        Console.WriteLine("gave up");
    }
}
