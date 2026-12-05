using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long balance;

    static void withdraw(long x) {
        if (x <= 0) throw new ArgumentException("invalid amount");
        if (x > balance) throw new InvalidOperationException("insufficient funds");
        balance -= x;
    }

    static void deposit(long x) {
        if (x <= 0) throw new ArgumentException("invalid amount");
        balance += x;
    }

    static void Main()
    {
        string[] first = Console.ReadLine().Split();
        balance = long.Parse(first[0]);
        int q = int.Parse(first[1]);
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            long x = long.Parse(p[1]);
            try {
                if (p[0] == "withdraw") withdraw(x);
                else deposit(x);
            } catch (Exception e) when (e is ArgumentException || e is InvalidOperationException) {
                Console.WriteLine(e.Message);
            }
        }
        Console.WriteLine("balance " + balance);
    }
}
