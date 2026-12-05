using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Account {
        protected long balance = 0;

        public void Deposit(long x) {
            balance += x;
        }

        public virtual bool Withdraw(long x) {
            if (x > balance) {
                Console.WriteLine("fail");
                return false;
            }
            balance -= x;
            Console.WriteLine("ok");
            return true;
        }

        public long Balance() {
            return balance;
        }
    }

    class SavingsAccount : Account {
        int withdrawals = 0;

        public override bool Withdraw(long x) {
            if (withdrawals >= 3) {
                Console.WriteLine("limit");
                return false;
            }
            bool done = base.Withdraw(x);
            if (done) withdrawals++;
            return done;
        }

        public void AddInterest(int r) {
            balance += balance * r / 100;
        }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int q = NextInt();
        var acc = new SavingsAccount();
        for (int i = 0; i < q; i++) {
            string cmd = Next();
            if (cmd == "deposit") acc.Deposit(NextLong());
            else if (cmd == "withdraw") acc.Withdraw(NextLong());
            else if (cmd == "interest") acc.AddInterest(NextInt());
            else Console.WriteLine(acc.Balance());
        }
    }
}
