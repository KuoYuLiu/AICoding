using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var votes = new SortedDictionary<string, int>(StringComparer.Ordinal);
        foreach (string name in Console.ReadLine().Split()) {
            votes.TryGetValue(name, out int c);
            votes[name] = c + 1;
        }
        string winner = "";
        int most = 0;
        foreach (var kv in votes) {
            Console.WriteLine(kv.Key + " " + kv.Value);
            if (kv.Value > most) {
                most = kv.Value;
                winner = kv.Key;
            }
        }
        Console.WriteLine("winner: " + winner);
    }
}
