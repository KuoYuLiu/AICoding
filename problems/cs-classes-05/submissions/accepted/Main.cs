using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Account {
        private long balance = 0;

        public void Deposit(long x) {
            balance += x;
        }

        public bool Withdraw(long x) {
            if (x > balance) return false;
            balance -= x;
            return true;
        }

        public long GetBalance() {
            return balance;
        }
    }

    static void Main()
    {
        var acc = new Account();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            long x = long.Parse(p[1]);
            if (p[0] == "deposit") acc.Deposit(x);
            else if (!acc.Withdraw(x)) Console.WriteLine("insufficient");
        }
        Console.WriteLine(acc.GetBalance());
    }
}
