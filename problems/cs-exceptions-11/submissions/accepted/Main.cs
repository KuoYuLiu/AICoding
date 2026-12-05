using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long parseOne(string token, int pos) {
        try {
            return int.Parse(token);
        } catch (FormatException) {
            throw new InvalidOperationException("error at position " + pos + ": " + token);
        }
    }

    static long sumAll(string[] tokens) {
        long sum = 0;
        for (int i = 0; i < tokens.Length; i++) sum += parseOne(tokens[i], i + 1);
        return sum;
    }

    static void Main()
    {
        string[] tokens = Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        try {
            Console.WriteLine(sumAll(tokens));
        } catch (InvalidOperationException e) {
            Console.WriteLine(e.Message);
        }
    }
}
