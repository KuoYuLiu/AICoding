using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Account {
        protected string id;
        protected long balance = 0;

        public Account(string id) {
            this.id = id;
        }

        public abstract string Type();
        public abstract bool CanWithdraw(long x);
        public abstract void MonthEnd();

        public void Deposit(long x) {
            balance += x;
        }

        public bool Withdraw(long x) {
            if (!CanWithdraw(x)) return false;
            balance -= x;
            return true;
        }

        public string Show() {
            return id + " " + Type() + " " + balance;
        }
    }

    class Checking : Account {
        long limit;
        public Checking(string id, long limit) : base(id) { this.limit = limit; }
        public override string Type() { return "checking"; }
        public override bool CanWithdraw(long x) { return balance - x >= -limit; }
        public override void MonthEnd() {
            if (balance < 0) balance -= 10;
        }
    }

    class Savings : Account {
        int rate;
        public Savings(string id, int rate) : base(id) { this.rate = rate; }
        public override string Type() { return "savings"; }
        public override bool CanWithdraw(long x) { return x <= balance; }
        public override void MonthEnd() {
            balance += balance * rate / 100;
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
        var accounts = new Dictionary<string, Account>();
        var order = new List<Account>();
        int q = NextInt();
        for (int i = 0; i < q; i++) {
            string cmd = Next();
            if (cmd == "open") {
                string kind = Next(), id = Next();
                long v = NextLong();
                if (accounts.ContainsKey(id)) {
                    Console.WriteLine("exists");
                    continue;
                }
                Account a = kind == "checking" ? (Account)new Checking(id, v) : new Savings(id, (int)v);
                accounts[id] = a;
                order.Add(a);
                Console.WriteLine("opened");
            } else if (cmd == "deposit" || cmd == "withdraw") {
                string id = Next();
                long x = NextLong();
                Account a;
                if (!accounts.TryGetValue(id, out a)) {
                    Console.WriteLine("no account");
                } else if (cmd == "deposit") {
                    a.Deposit(x);
                    Console.WriteLine("ok");
                } else {
                    Console.WriteLine(a.Withdraw(x) ? "ok" : "fail");
                }
            } else if (cmd == "transfer") {
                string fromId = Next(), toId = Next();
                long x = NextLong();
                if (!accounts.ContainsKey(fromId) || !accounts.ContainsKey(toId)) {
                    Console.WriteLine("no account");
                } else if (accounts[fromId].Withdraw(x)) {
                    accounts[toId].Deposit(x);
                    Console.WriteLine("ok");
                } else {
                    Console.WriteLine("fail");
                }
            } else if (cmd == "month") {
                foreach (Account a in order) a.MonthEnd();
            } else {
                string id = Next();
                Console.WriteLine(accounts.ContainsKey(id) ? accounts[id].Show() : "no account");
            }
        }
    }
}
